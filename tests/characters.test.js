import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, DEFAULT_CHARACTER, getCharacter } from '../src/game/characters.js';

test('the character roster has eight distinct heroes', () => {
  assert.equal(CHARACTERS.length, 8);
  assert.equal(new Set(CHARACTERS.map((character) => character.id)).size, 8);
  assert.equal(new Set(CHARACTERS.map((character) => character.name)).size, 8);
});

test('the default hero is free and included in the roster', () => {
  const hero = getCharacter(DEFAULT_CHARACTER);
  assert.equal(hero.id, DEFAULT_CHARACTER);
  assert.equal(hero.cost, 0);
});

test('all heroes have valid unlock costs and visual palettes', () => {
  for (const hero of CHARACTERS) {
    assert.ok(Number.isInteger(hero.cost) && hero.cost >= 0);
    for (const key of ['skin', 'outfit', 'outfitDark', 'trousers', 'boots', 'hair', 'scarf', 'gold']) {
      assert.ok(Number.isInteger(hero[key]), `${hero.id} is missing ${key}`);
    }
  }
});

test('unknown hero IDs fall back to the default hero', () => {
  assert.equal(getCharacter('not-a-hero').id, DEFAULT_CHARACTER);
});
