const assert = require('node:assert/strict');

// |actual - expected| <= tolerance, with both values in the failure message.
const assertClose = (actual, expected, tolerance, message) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${message}: ${actual} vs ${expected}`);
};

module.exports = { assertClose };
