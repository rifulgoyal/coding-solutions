const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const intervals = [];
const context = {
  window: { __PCS_TEST_MODE__: true, addEventListener() {} },
  document: { querySelectorAll() { return []; }, body: { innerText: "" } },
  location: { origin: "https://algomaster.io", pathname: "/learn/dsa/example" },
  chrome: {},
  console,
  URL,
  Promise,
  Date,
  Set,
  setTimeout,
  setInterval(callback) {
    const interval = { callback, cleared: false };
    intervals.push(interval);
    return interval;
  },
  clearInterval(interval) { interval.cleared = true; },
};

vm.runInNewContext(
  fs.readFileSync(path.join(__dirname, "../content/algomaster.js"), "utf8"),
  context
);

const { createReviewCountdown } = context.window.__PCS_TEST_HOOKS__;

function makeClassList() {
  const values = new Set();
  return {
    add(value) { values.add(value); },
    remove(value) { values.delete(value); },
    contains(value) { return values.has(value); },
  };
}

function makeTimer() {
  return { textContent: "15s", classList: makeClassList() };
}

function makeCard() {
  const listeners = {};
  return {
    listeners,
    addEventListener(type, callback) { listeners[type] = callback; },
  };
}

function tick(interval, count) {
  for (let i = 0; i < count; i++) interval.callback();
}

// Countdown reaches danger state before user interaction.
const timer = makeTimer();
const card = makeCard();
let expired = 0;
const countdown = createReviewCountdown(timer, timer, card, () => expired++);
const activeInterval = intervals[0];

tick(activeInterval, 10);
assert.equal(timer.textContent, "5s");
assert.equal(timer.classList.contains("cp-expiring"), true);

// Any interaction permanently disarms it; focusout is deliberately not observed.
card.listeners.focusin();
assert.equal(activeInterval.cleared, true);
assert.equal(timer.classList.contains("cp-expiring"), false);
assert.equal(timer.classList.contains("cp-disarmed"), true);
assert.equal(card.listeners.focusout, undefined);

tick(activeInterval, 20);
card.listeners.pointerdown();
card.listeners.click();
assert.equal(timer.textContent, "5s", "the visible timer stays frozen after interaction");
assert.equal(expired, 0, "an interacted card must never expire");
countdown.stop();

// A card with no interaction still expires normally.
const untouchedTimer = makeTimer();
const untouchedCard = makeCard();
let untouchedExpired = 0;
createReviewCountdown(untouchedTimer, untouchedTimer, untouchedCard, () => untouchedExpired++);
const untouchedInterval = intervals[1];
tick(untouchedInterval, 15);
assert.equal(untouchedTimer.textContent, "0s");
assert.equal(untouchedExpired, 1);

console.log("Review-card countdown: interaction permanently disarms expiry; untouched cards still expire.");
