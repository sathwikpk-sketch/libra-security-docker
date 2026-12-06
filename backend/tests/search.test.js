const test = require("node:test");
const assert = require("node:assert/strict");
const { escapeRegex } = require("../utils/search");

test("escapes regex metacharacters in user search text", () => {
  const input = ".*(admin)+[test]?";
  const escaped = escapeRegex(input);
  assert.equal(new RegExp(escaped).test(input), true);
  assert.equal(new RegExp(escaped).test("unrelated admin text"), false);
});

test("leaves ordinary search text unchanged", () => {
  assert.equal(escapeRegex("The Hobbit"), "The Hobbit");
});

test("converts non-string input safely", () => {
  assert.equal(escapeRegex(12345), "12345");
});
